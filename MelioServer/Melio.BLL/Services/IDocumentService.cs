using Melio.BLL.DTOs;

namespace Melio.BLL.Services
{
    public interface IDocumentService
    {
        Task<List<DocumentResponse>> GetAllAsync(int userId);
        Task<List<DocumentResponse>> GetByTypeAsync(int userId, string type);
        Task<DocumentResponse> GetByIdAsync(int id, int userId);
        Task<DocumentResponse> CreateAsync(DocumentRequest request, int userId);
        Task<DocumentResponse> UpdateAsync(int id, DocumentRequest request, int userId);
        Task DeleteAsync(int id, int userId);
    }
}