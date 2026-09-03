using System.Net;
using System.Text.Json;
using Melio.BLL.Exceptions;

namespace Melio.API.Middlewares
{
    /// <summary>
    /// Catches every exception thrown anywhere in the pipeline and turns it
    /// into a consistent JSON response with the right status code.
    /// Registered first in Program.cs so it wraps everything below it.
    /// </summary>
    public class ErrorHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ErrorHandlingMiddleware> _logger;

        public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                await HandleExceptionAsync(context, ex);
            }
        }

        private async Task HandleExceptionAsync(HttpContext context, Exception ex)
        {
            int statusCode = ex switch
            {
                NotFoundException => (int)HttpStatusCode.NotFound,
                BadRequestException => (int)HttpStatusCode.BadRequest,
                _ => (int)HttpStatusCode.InternalServerError
            };

            _logger.LogError(ex, "Request failed: {Method} {Path}",
                context.Request.Method, context.Request.Path);

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = statusCode;

            // Internal errors are logged in full but never sent to the client.
            var errorResponse = new
            {
                statusCode,
                message = statusCode == (int)HttpStatusCode.InternalServerError
                    ? "אירעה שגיאה בשרת. נסי שוב מאוחר יותר."
                    : ex.Message
            };

            var options = new JsonSerializerOptions
            {
                Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
            };

            await context.Response.WriteAsync(JsonSerializer.Serialize(errorResponse, options));
        }
    }
}