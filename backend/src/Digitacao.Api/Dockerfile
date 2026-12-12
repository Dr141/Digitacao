FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/Digitacao.Api/Digitacao.Api.csproj src/Digitacao.Api/
RUN dotnet restore src/Digitacao.Api/Digitacao.Api.csproj

COPY src/Digitacao.Api/ src/Digitacao.Api/
RUN dotnet publish src/Digitacao.Api/Digitacao.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Digitacao.Api.dll"]
