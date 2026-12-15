FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj files first for layer caching
COPY ServiceDesk.Api/ServiceDesk.Api.csproj ServiceDesk.Api/
COPY ServiceDesk.Core/ServiceDesk.Core.csproj ServiceDesk.Core/
COPY ServiceDesk.Infrastructure/ServiceDesk.Infrastructure.csproj ServiceDesk.Infrastructure/
COPY ServiceDesk.Tests/ServiceDesk.Tests.csproj ServiceDesk.Tests/

RUN dotnet restore ServiceDesk.Api/ServiceDesk.Api.csproj

COPY . .

RUN dotnet publish ServiceDesk.Api/ServiceDesk.Api.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "ServiceDesk.Api.dll"]
