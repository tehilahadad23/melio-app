using Melio.BLL.DTOs;

namespace Melio.BLL.Services
{
    public interface IDocumentService
    {
        List<DocumentResponse> GetAll(int userId);
        List<DocumentResponse> GetByType(int userId, string type);
        DocumentResponse? GetById(int id, int userId);
        DocumentResponse Create(DocumentRequest request, int userId);
        DocumentResponse? Update(int id, DocumentRequest request, int userId);
        bool Delete(int id, int userId);
    }
}