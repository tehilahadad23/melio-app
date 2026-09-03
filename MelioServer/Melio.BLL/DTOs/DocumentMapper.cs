using Melio.DAL.Entities;

namespace Melio.BLL.DTOs
{
    /// <summary>
    /// Converts between Document entities and their DTOs.
    /// </summary>
    public static class DocumentMapper
    {
        // Entity -> what we send back to the client.
        public static DocumentResponse ToResponse(Document document)
        {
            return new DocumentResponse
            {
                Id = document.Id,
                Name = document.Name,
                FileUrl = document.FileUrl,
                Type = document.Type,
                SubFolder = document.SubFolder,
                Summary = document.Summary,
                Date = document.Date,
                CreatedAt = document.CreatedAt
            };
        }

        // What the client sent -> entity we can save.
        public static Document ToEntity(DocumentRequest request)
        {
            return new Document
            {
                Name = request.Name,
                FileUrl = request.FileUrl,
                Type = request.Type,
                SubFolder = request.SubFolder,
                Summary = request.Summary,
                Date = request.Date
            };
        }
    }
}