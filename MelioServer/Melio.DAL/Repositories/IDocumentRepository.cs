using Melio.DAL.Entities;

namespace Melio.DAL.Repositories
{
    public interface IDocumentRepository
    {
        Task<List<Document>> GetAllByUserAsync(int userId);
        Task<List<Document>> GetByTypeAsync(int userId, string type);
        Task<Document?> GetByIdAsync(int id);
        Task<Document> AddAsync(Document document);
        Task<Document?> UpdateAsync(Document document);
        Task<bool> DeleteAsync(int id);
    }
}