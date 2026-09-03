using System;

namespace Melio.DAL.Entities
{
    /// <summary>
    /// A doctor saved by a specific user.
    /// This is an owned entity: each user manages their own list of doctors,
    /// so the same physician may appear more than once across different users.
    /// </summary>
    public class Doctor
    {
        // Primary Key.
        // int because SQL Server generates it automatically as an identity column.
        public int Id { get; set; }

        // Required - a doctor record is meaningless without a name.
        public string Name { get; set; } = string.Empty;

        // Optional - the user may not know these details when saving the doctor.
        public string? Specialty { get; set; }
        public string? HealthFund { get; set; }
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? Address { get; set; }

        public DateTime CreatedAt { get; set; }

        // Foreign Key - the owner of this record.
        // Name follows EF Core convention: <NavigationProperty> + "Id".
        public int UserId { get; set; }

        // Navigation Property - NOT a column in the table.
        // null! tells the compiler EF will populate this at runtime.
        public User User { get; set; } = null!;
    }
}