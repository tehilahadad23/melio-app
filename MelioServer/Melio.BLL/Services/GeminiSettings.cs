namespace Melio.BLL.Services
{
    /// <summary>
    /// Settings for the Gemini API. Filled by the API layer from configuration,
    /// so the BLL never needs to know where the key comes from.
    /// </summary>
    public class GeminiSettings
    {
        public string ApiKey { get; set; } = string.Empty;
    }
}