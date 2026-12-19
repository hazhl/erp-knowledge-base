using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ErpKnowledgeBase.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddDatabaseIntegrityConstraints : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddCheckConstraint(
                name: "CK_CaseRevisions_PublicationState",
                table: "CaseRevisions",
                sql: "(\r\n            (\r\n                [PublishedVersionNumber] IS NULL\r\n                AND [PublishedAtUtc] IS NULL\r\n            )\r\n            OR\r\n            (\r\n                [PublishedVersionNumber] IS NOT NULL\r\n                AND [PublishedVersionNumber] > 0\r\n                AND [PublishedAtUtc] IS NOT NULL\r\n            )\r\n        )");

            migrationBuilder.AddCheckConstraint(
                name: "CK_CaseEditRequests_DistinctRevisions",
                table: "CaseEditRequests",
                sql: "[BaseRevisionId] <> [ProposedRevisionId]");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Attachments_ValidSize",
                table: "Attachments",
                sql: "(\r\n            [SizeBytes] > 0\r\n            AND [SizeBytes] <= 10485760\r\n            AND [SizeBytes] = DATALENGTH([FileContent])\r\n        )");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_CaseRevisions_PublicationState",
                table: "CaseRevisions");

            migrationBuilder.DropCheckConstraint(
                name: "CK_CaseEditRequests_DistinctRevisions",
                table: "CaseEditRequests");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Attachments_ValidSize",
                table: "Attachments");
        }
    }
}
