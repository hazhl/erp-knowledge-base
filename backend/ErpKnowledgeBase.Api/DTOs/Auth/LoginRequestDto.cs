using System.ComponentModel.DataAnnotations;

namespace ErpKnowledgeBase.Api.DTOs.Auth;

/// <summary>
/// Credentials submitted when logging in.
/// </summary>
public class LoginRequestDto
{
    [Required]
    [EmailAddress]
    [StringLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(256)]
    public string Password { get; set; } = string.Empty;
}