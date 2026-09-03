using Melio.DAL.Entities;

namespace Melio.DAL.Repositories
{
    public interface IDocumentRepository
    {
        List<Document> GetAllByUser(int userId);
        List<Document> GetByType(int userId, string type);
        Document? GetById(int id);
        Document Add(Document document);
        Document? Update(Document document);
        bool Delete(int id);
    }
}