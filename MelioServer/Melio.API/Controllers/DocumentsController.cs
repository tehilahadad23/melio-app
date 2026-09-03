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
        public ActionResult<List<DocumentResponse>> GetAll([FromQuery] int userId, [FromQuery] string? type)
        {
            var documents = _service.GetByType(userId, type ?? "");
            return Ok(documents);
        }

        // GET: api/documents/5?userId=1
        [HttpGet("{id}")]
        public ActionResult<DocumentResponse> GetById(int id, [FromQuery] int userId)
        {
            var document = _service.GetById(id, userId);
            return Ok(document);
        }

        // POST: api/documents?userId=1
        [HttpPost]
        public ActionResult<DocumentResponse> Create([FromBody] DocumentRequest request, [FromQuery] int userId)
        {
            var created = _service.Create(request, userId);
            return Ok(created);
        }

        // PUT: api/documents/5?userId=1
        [HttpPut("{id}")]
        public ActionResult<DocumentResponse> Update(int id, [FromBody] DocumentRequest request, [FromQuery] int userId)
        {
            var updated = _service.Update(id, request, userId);
            return Ok(updated);
        }

        // DELETE: api/documents/5?userId=1
        [HttpDelete("{id}")]
        public ActionResult Delete(int id, [FromQuery] int userId)
        {
            _service.Delete(id, userId);
            return NoContent();
        }
    }
}