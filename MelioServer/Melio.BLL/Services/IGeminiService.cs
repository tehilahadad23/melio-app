namespace Melio.BLL.Services
{
    public interface IGeminiService
    {
        /// <summary>
        /// Sends a medical document to Gemini and returns the analysis as a JSON string.
        /// </summary>
        Task<string> AnalyzeDocumentAsync(byte[] fileContent, string mimeType);
    }
}