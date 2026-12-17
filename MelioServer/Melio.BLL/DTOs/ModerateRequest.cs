namespace Melio.BLL.DTOs
{
    /// <summary>
    /// The body of a moderation request: the forum text to check.
    /// </summary>
    public class ModerateRequest
    {
        public string Text { get; set; } = string.Empty;
    }
}