using Melio.BLL.DTOs;
using Melio.BLL.Exceptions;
using Melio.DAL.Repositories;

namespace Melio.BLL.Services
{
    /// <summary>
    /// Business rules for documents: validation and ownership checks.
    /// Receives and returns DTOs - entities never leave this layer.
    /// Failures are raised as exceptions and handled centrally by middleware.
    /// 
    /// NOTE: AI classification (name, category and summary) currently runs on
    /// the client using Gemini. Planned improvement: move it into this service,
    /// so the API key is never exposed and the logic cannot be bypassed.
    /// </summary>
    public class DocumentService : IDocumentService
    {
        private readonly IDocumentRepository _repository;

        public DocumentService(IDocumentRepository repository)
        {
            _repository = repository;
        }

        public List<DocumentResponse> GetAll(int userId)
        {
            var documents = _repository.GetAllByUser(userId);
            return documents.Select(DocumentMapper.ToResponse).ToList();
        }

        public List<DocumentResponse> GetByType(int userId, string type)
        {
            // No category selected - return everything.
            var documents = string.IsNullOrWhiteSpace(type)
                ? _repository.GetAllByUser(userId)
                : _repository.GetByType(userId, type);

            return documents.Select(DocumentMapper.ToResponse).ToList();
        }

        public DocumentResponse GetById(int id, int userId)
        {
            var document = _repository.GetById(id);

            // Not found and "not yours" raise the same error on purpose,
            // so the API never reveals that another user's document exists.
            if (document == null || document.UserId != userId)
                throw new NotFoundException($"מסמך עם מזהה {id} לא נמצא");

            return DocumentMapper.ToResponse(document);
        }

        public DocumentResponse Create(DocumentRequest request, int userId)
        {
            if (string.IsNullOrWhiteSpace(request.Name))
                throw new BadRequestException("שם המסמך הוא שדה חובה");

            if (string.IsNullOrWhiteSpace(request.FileUrl))
                throw new BadRequestException("חסר קובץ למסמך");

            var document = DocumentMapper.ToEntity(request);

            // Default category when the file could not be classified.
            if (string.IsNullOrWhiteSpace(document.Type))
                document.Type = "כללי";

            // The server decides these - the client cannot even send them.
            document.UserId = userId;
            document.CreatedAt = DateTime.UtcNow;

            var created = _repository.Add(document);
            return DocumentMapper.ToResponse(created);
        }

        public DocumentResponse Update(int id, DocumentRequest request, int userId)
        {
            var existing = _repository.GetById(id);

            if (existing == null || existing.UserId != userId)
                throw new NotFoundException($"מסמך עם מזהה {id} לא נמצא");

            if (string.IsNullOrWhiteSpace(request.Name))
                throw new BadRequestException("שם המסמך הוא שדה חובה");

            var document = DocumentMapper.ToEntity(request);

            if (string.IsNullOrWhiteSpace(document.Type))
                document.Type = "כללי";

            // The id from the URL wins over anything in the body.
            document.Id = id;
            document.UserId = userId;

            var updated = _repository.Update(document);

            if (updated == null)
                throw new NotFoundException($"מסמך עם מזהה {id} לא נמצא");

            return DocumentMapper.ToResponse(updated);
        }

        public void Delete(int id, int userId)
        {
            var existing = _repository.GetById(id);

            if (existing == null || existing.UserId != userId)
                throw new NotFoundException($"מסמך עם מזהה {id} לא נמצא");

            _repository.Delete(id);
        }
    }
}