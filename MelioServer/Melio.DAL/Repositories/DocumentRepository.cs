using Melio.DAL.Entities;
using Microsoft.EntityFrameworkCore;

namespace Melio.DAL.Repositories
{
    /// <summary>
    /// Data access for documents. Queries only - no business rules.
    /// All methods are async so the thread is released while the
    /// database call is in flight, instead of blocking on I/O.
    /// </summary>
    public class DocumentRepository : IDocumentRepository
    {
        private readonly MelioDbContext _context;

        public DocumentRepository(MelioDbContext context)
        {
            _context = context;
        }

        public async Task<List<Document>> GetAllByUserAsync(int userId)
        {
            return await _context.Documents
                                 .Where(d => d.UserId == userId)
                                 .OrderByDescending(d => d.CreatedAt)
                                 .ToListAsync();
        }

        public async Task<List<Document>> GetByTypeAsync(int userId, string type)
        {
            return await _context.Documents
                                 .Where(d => d.UserId == userId && d.Type == type)
                                 .OrderByDescending(d => d.CreatedAt)
                                 .ToListAsync();
        }

        public async Task<Document?> GetByIdAsync(int id)
        {
            return await _context.Documents.FirstOrDefaultAsync(d => d.Id == id);
        }

        public async Task<Document> AddAsync(Document document)
        {
            await _context.Documents.AddAsync(document);
            await _context.SaveChangesAsync();
            return document;
        }

        public async Task<Document?> UpdateAsync(Document document)
        {
            var existing = await _context.Documents.FirstOrDefaultAsync(d => d.Id == document.Id);
            if (existing == null)
                return null;

            existing.Name = document.Name;
            existing.Type = document.Type;
            existing.SubFolder = document.SubFolder;
            existing.Summary = document.Summary;
            existing.Date = document.Date;

            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var document = await _context.Documents.FirstOrDefaultAsync(d => d.Id == id);
            if (document == null)
                return false;

            _context.Documents.Remove(document);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}