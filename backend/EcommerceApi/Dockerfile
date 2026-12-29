# ==============================================================================
# Stage 1: Build & Publish ASP.NET Core 10 API
# ==============================================================================
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy csproj and restore NuGet dependencies first (layer caching)
COPY ["EcommerceApi.csproj", "./"]
RUN dotnet restore "EcommerceApi.csproj"

# Copy remaining source files and publish release build
COPY . .
RUN dotnet publish "EcommerceApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# ==============================================================================
# Stage 2: Lightweight ASP.NET Runtime Container
# ==============================================================================
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080

COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "EcommerceApi.dll"]
