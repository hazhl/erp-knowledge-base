using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;
using ErpKnowledgeBase.Api.Data;
using ErpKnowledgeBase.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using ErpKnowledgeBase.Api.Setup;
using ErpKnowledgeBase.Api.Authorization;
using Microsoft.AspNetCore.Authorization;
using ErpKnowledgeBase.Api.Services.Search;
using ErpKnowledgeBase.Api.Services.Attachments;
using Microsoft.AspNetCore.DataProtection;

var builder = WebApplication.CreateBuilder(args);

// =====================================================
// CORS CONFIGURATION
// =====================================================

builder.Services.AddCors(options =>
{
    options.AddPolicy("TauriDevelopment", policy =>
    {
        policy
            .WithOrigins("http://localhost:1420")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Register application services.
builder.Services.AddScoped<SearchQueryExpansionService>();
builder.Services.AddScoped<CaseSearchService>();
builder.Services.AddScoped<AttachmentValidationService>();

// =====================================================
// 1. DATABASE CONFIGURATION
// =====================================================

var connectionString =
    builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "The DefaultConnection connection string is missing.");

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(connectionString));

// =====================================================
// DATA PROTECTION CONFIGURATION
// =====================================================

var dataProtection = builder.Services
    .AddDataProtection()
    .SetApplicationName(
        $"ErpKnowledgeBase-{builder.Environment.EnvironmentName}");

var keyDirectory =
    builder.Configuration["DataProtection:KeyDirectory"];

if (!string.IsNullOrWhiteSpace(keyDirectory))
{
    if (!OperatingSystem.IsWindows())
    {
        throw new InvalidOperationException(
            "The configured Data Protection key storage " +
            "requires Windows.");
    }

    if (!Path.IsPathFullyQualified(keyDirectory))
    {
        throw new InvalidOperationException(
            "The Data Protection key directory " +
            "must be an absolute path.");
    }

    dataProtection
        .PersistKeysToFileSystem(
            new DirectoryInfo(keyDirectory))
        .ProtectKeysWithDpapi();
}

// =====================================================
// 2. ASP.NET CORE IDENTITY
// =====================================================

// Configure user management and password requirements.
builder.Services
    .AddIdentityCore<User>(options =>
    {
        // Password requirements
        options.Password.RequiredLength = 10;
        options.Password.RequireDigit = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireNonAlphanumeric = true;

        // Account lockout settings
        options.Lockout.DefaultLockoutTimeSpan =
            TimeSpan.FromMinutes(15);

        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.AllowedForNewUsers = true;

        // Require unique email addresses.
        options.User.RequireUniqueEmail = true;
    })
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<ApplicationDbContext>()
    .AddSignInManager()
    .AddDefaultTokenProviders();

// =====================================================
// 3. AUTHENTICATION
// =====================================================

// Authenticate API requests using ASP.NET Core Identity
// bearer tokens issued through the authentication controller.
builder.Services
    .AddAuthentication(IdentityConstants.BearerScheme)
    .AddBearerToken(
        IdentityConstants.BearerScheme,
        options =>
        {
            options.BearerTokenExpiration =
                TimeSpan.FromHours(1);
        });
// =====================================================
// 4. AUTHORIZATION
// =====================================================

// Define role-based access policies.

builder.Services.AddScoped<
    IAuthorizationHandler,
    ActiveAccountHandler>();

builder.Services.AddAuthorization(options =>
{
    // Default policy for endpoints using [Authorize].
    options.DefaultPolicy = new AuthorizationPolicyBuilder(
        IdentityConstants.BearerScheme)
        .RequireAuthenticatedUser()
        .RequireRole("Employee", "Manager")
        .AddRequirements(new ActiveAccountRequirement())
        .Build();

    // Manager-only endpoints require an active manager.
    options.AddPolicy("ManagerOnly", new AuthorizationPolicyBuilder(
        IdentityConstants.BearerScheme)
        .RequireAuthenticatedUser()
        .RequireRole("Manager")
        .AddRequirements(new ActiveAccountRequirement())
        .Build());

    // Shared endpoints require an active employee or manager.
    options.AddPolicy("ActiveStaffRole", new AuthorizationPolicyBuilder(
        IdentityConstants.BearerScheme)
        .RequireAuthenticatedUser()
        .RequireRole("Employee", "Manager")
        .AddRequirements(new ActiveAccountRequirement())
        .Build());

    // Apply active-account checks to endpoints by default.
    options.FallbackPolicy = options.DefaultPolicy;
});


// =====================================================
// 5. API SERVICES
// =====================================================

// Register API controllers.
builder.Services.AddControllers();

// Enable standardized API error responses.
builder.Services.AddProblemDetails();

// Enable OpenAPI document generation.
builder.Services.AddOpenApi();

// =====================================================
// AUTHENTICATION RATE LIMITING
// =====================================================

builder.Services.AddRateLimiter(options =>
{
    // Return HTTP 429 when a request exceeds its limit.
    options.RejectionStatusCode =
        StatusCodes.Status429TooManyRequests;

    // Login rate limit.
    options.AddPolicy("LoginPolicy", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey:
                context.Connection.RemoteIpAddress?.ToString()
                ?? "unknown",

            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 20,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true
            }));

    // Registration rate limit.
    options.AddPolicy("RegistrationPolicy", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey:
                context.Connection.RemoteIpAddress?.ToString()
                ?? "unknown",

            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                AutoReplenishment = true
            }));

    // Limit simultaneous attachment uploads.
    options.AddConcurrencyLimiter(
        "AttachmentUploadPolicy",
        limiterOptions =>
        {
            limiterOptions.PermitLimit = 2;
            limiterOptions.QueueLimit = 0;
        });

    // Limit simultaneous attachment downloads and previews.
    options.AddConcurrencyLimiter(
        "AttachmentDownloadPolicy",
        limiterOptions =>
        {
            limiterOptions.PermitLimit = 6;
            limiterOptions.QueueLimit = 0;
        });
});

var app = builder.Build();

// =====================================================
// ONE-TIME INITIAL MANAGER SETUP
// =====================================================

// Run only when explicitly requested from the CLI.
// Never expose this operation through an HTTP endpoint.
if (args.Length == 1 &&
    args[0] == "--seed-first-manager")
{
    await InitialManagerSeeder.RunAsync(app.Services);
    return;
}

// =====================================================
// 6. HTTP REQUEST PIPELINE
// =====================================================

// Handle unexpected exceptions globally.
app.UseExceptionHandler(new ExceptionHandlerOptions
{
    StatusCodeSelector = exception =>
        exception is BadHttpRequestException badRequest
            ? badRequest.StatusCode
            : StatusCodes.Status500InternalServerError
});

// Generate responses for otherwise empty HTTP errors.
app.UseStatusCodePages();

// Expose OpenAPI documentation in development only.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Redirect HTTP requests to HTTPS where configured.
// Allow HTTPS redirection during local development.
// Reject insecure requests in deployed environments.

if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
else
{
    app.Use(async (context, next) =>
    {
        if (!context.Request.IsHttps)
        {
            context.Response.StatusCode =
                StatusCodes.Status400BadRequest;

            return;
        }

        await next(context);
    });
}

// Identify the requested endpoint.
app.UseRouting();

// Handle CORS before authentication and authorization.
if (app.Environment.IsDevelopment())
{
    app.UseCors("TauriDevelopment");
}

// Authenticate the incoming request.
app.UseAuthentication();

// Enforce endpoint-specific rate limiting.
app.UseRateLimiter();

// Check permissions.
app.UseAuthorization();

// Map API controller endpoints.
app.MapControllers();

app.Run();
