using System;

namespace Melio.DAL.Entities
{
    public class MedicalTask
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        public bool Completed { get; set; }
        public bool Urgent { get; set; }
        public DateTime CreatedAt { get; set; }

        // Foreign Key
        public int UserId { get; set; }
        public int? DocumentId { get; set; }

        // Navigation Property
        public User User { get; set; } = null!;
    }
}