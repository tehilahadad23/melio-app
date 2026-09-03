namespace Melio.BLL.DTOs
{
    public class DocumentRequest
    {
        public string Name { get; set; } = string.Empty;
        public string FileUrl { get; set; } = string.Empty;
        public string? Type { get; set; }
        public string? SubFolder { get; set; }
        public string? Summary { get; set; }
        public DateTime? Date { get; set; }
    }
}