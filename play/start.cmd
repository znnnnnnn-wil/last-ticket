@echo off
cd /d "%~dp0.."
if not exist server\target\festival-v9.jar (
  node play\build.cjs || exit /b 1
  call mvn -f server\pom.xml -Pplay package "-Dgame.name=festival-v9" || exit /b 1
)
echo http://127.0.0.1:18779/
java -jar server\target\festival-v9.jar --server.port=18779 --server.address=127.0.0.1 --spring.datasource.url=jdbc:h2:mem:play --game.launcher=true --spring.web.resources.static-locations=file:./play/web/
