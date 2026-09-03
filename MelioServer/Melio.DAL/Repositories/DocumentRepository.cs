using Melio.DAL.Entities;

namespace Melio.DAL.Repositories
{
    /// <summary>
    /// Data access for documents. Queries only - no business rules.
    /// </summary>
    public class DocumentRepository : IDocumentRepository
    {
        private readonly MelioDbContext _context;

        public DocumentRepository(MelioDbContext context)
        {
            _context = context;
        }

        public List<Document> GetAllByUser(int userId)
        {
            return _context.Documents
                           .Where(d => d.UserId == userId)
                           .OrderByDescending(d => d.CreatedAt)
                           .ToList();
        }

        public List<Document> GetByType(int userId, string type)
        {
            return _context.Documents
                           .Where(d => d.UserId == userId && d.Type == type)
                           .OrderByDescending(d => d.CreatedAt)
                           .ToList();
        }

        public Document? GetById(int id)
        {
            return _context.Documents.FirstOrDefault(d => d.Id == id);
        }

        public Document Add(Document document)
        {
            _context.Documents.Add(document);
            _context.SaveChanges();
            return document;
        }

        public Document? Update(Document document)
        {
            var existing = _context.Documents.FirstOrDefault(d => d.Id == document.Id);
            if (existing == null)
                return null;

            existing.Name = document.Name;
            existing.Type = document.Type;
            existing.SubFolder = document.SubFolder;
            existing.Summary = document.Summary;
            existing.Date = document.Date;

            _context.SaveChanges();
            return existing;
        }

        public bool Delete(int id)
        {
            var document = _context.Documents.FirstOrDefault(d => d.Id == id);
            if (document == null)
                return false;

            _context.Documents.Remove(document);
            _context.SaveChanges();
            return true;
        }
    }
}