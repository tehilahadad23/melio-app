using System;

namespace Melio.DAL.Entities
{
    public class Document
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string FileUrl { get; set; } = string.Empty;

        public string? Type { get; set; }
        public string? SubFolder { get; set; }
        public string? Summary { get; set; }

        public DateTime? Date { get; set; }
        public DateTime CreatedAt { get; set; }

        public int UserId { get; set; }

        public User User { get; set; } = null!;
    }
}