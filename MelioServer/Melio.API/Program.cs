using Melio.API.Middlewares;
using Melio.BLL.Services;
using Melio.DAL;
using Melio.DAL.Repositories;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddDbContext<MelioDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Register the application services for Dependency Injection.
builder.Services.AddScoped<IDoctorRepository, DoctorRepository>();
builder.Services.AddScoped<IDoctorService, DoctorService>();
builder.Services.AddScoped<IDocumentRepository, DocumentRepository>();
builder.Services.AddScoped<IDocumentService, DocumentService>();
// Gemini: the key comes from User Secrets locally, and from an environment variable on the server.
builder.Services.AddSingleton(new GeminiSettings
{
    ApiKey = builder.Configuration["Gemini:ApiKey"]
        ?? throw new InvalidOperationException("Gemini:ApiKey is missing from configuration.")
});
builder.Services.AddHttpClient<IGeminiService, GeminiService>();

// Allow the React app to call this API from a different origin.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.

// First in the pipeline on purpose: its try/catch wraps everything below,
// so an exception thrown anywhere still returns a clean JSON response.
app.UseMiddleware<ErrorHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Must come before MapControllers, otherwise the request is blocked
// before it ever reaches a controller.
app.UseCors("AllowReactApp");

app.UseAuthorization();

app.MapControllers();

app.Run();