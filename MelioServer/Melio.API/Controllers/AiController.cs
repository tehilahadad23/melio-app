using Melio.BLL.Services;
using Melio.BLL.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace Melio.API.Controllers
{
    [ApiController]
    [Route("api/ai")]
    public class AiController : ControllerBase
    {
        private static readonly string[] AllowedTypes =
            { "application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic" };

        private const long MaxFileSize = 10 * 1024 * 1024; // 10 MB
        private const int MaxTextLength = 5000; 

        private readonly IGeminiService _gemini;

        public AiController(IGeminiService gemini)
        {
            _gemini = gemini;
        }

        // POST api/ai/analyze-document
        [HttpPost("analyze-document")]
        public async Task<IActionResult> AnalyzeDocument(IFormFile file)
        {
            if (file is null || file.Length == 0)
                return BadRequest("No file was uploaded.");

            if (file.Length > MaxFileSize)
                return BadRequest("File is too large (max 10 MB).");

            if (!AllowedTypes.Contains(file.ContentType))
                return BadRequest("Only PDF or image files can be analyzed.");

            using var stream = new MemoryStream();
            await file.CopyToAsync(stream);

            var json = await _gemini.AnalyzeDocumentAsync(stream.ToArray(), file.ContentType);
            return Content(json, "application/json");
            
        }
                // POST api/ai/moderate
        [HttpPost("moderate")]
        public async Task<IActionResult> Moderate([FromBody] ModerateRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Text))
                return BadRequest("Text is empty.");

            if (request.Text.Length > MaxTextLength)
                return BadRequest($"Text is too long (max {MaxTextLength} characters).");

            var json = await _gemini.ModerateTextAsync(request.Text);
            return Content(json, "application/json");
        }
    }
}