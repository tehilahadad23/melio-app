using Melio.BLL.DTOs;
using Melio.BLL.Services;
using Microsoft.AspNetCore.Mvc;

namespace Melio.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DocumentsController : ControllerBase
    {
        private readonly IDocumentService _service;

        public DocumentsController(IDocumentService service)
        {
            _service = service;
        }

        // Temporary: until authentication is added, the user id comes from a query parameter.
        // Errors are not handled here - exceptions from the service layer
        // are caught and formatted by ErrorHandlingMiddleware.

        // GET: api/documents?userId=1&type=דימות
        [HttpGet]
        public async Task<ActionResult<List<DocumentResponse>>> GetAll([FromQuery] int userId, [FromQuery] string? type)
        {
            var documents = await _service.GetByTypeAsync(userId, type ?? "");
            return Ok(documents);
        }

        // GET: api/documents/5?userId=1
        [HttpGet("{id}")]
        public async Task<ActionResult<DocumentResponse>> GetById(int id, [FromQuery] int userId)
        {
            var document = await _service.GetByIdAsync(id, userId);
            return Ok(document);
        }

        // POST: api/documents?userId=1
        [HttpPost]
        public async Task<ActionResult<DocumentResponse>> Create([FromBody] DocumentRequest request, [FromQuery] int userId)
        {
            var created = await _service.CreateAsync(request, userId);
            return Ok(created);
        }

        // PUT: api/documents/5?userId=1
        [HttpPut("{id}")]
        public async Task<ActionResult<DocumentResponse>> Update(int id, [FromBody] DocumentRequest request, [FromQuery] int userId)
        {
            var updated = await _service.UpdateAsync(id, request, userId);
            return Ok(updated);
        }

        // DELETE: api/documents/5?userId=1
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id, [FromQuery] int userId)
        {
            await _service.DeleteAsync(id, userId);
            return NoContent();
        }
    }
}