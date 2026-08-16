FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /workspace

COPY pom.xml .
RUN mvn -B -ntp dependency:go-offline

COPY src src
RUN mvn -B -ntp verify

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S opticflow && adduser -S opticflow -G opticflow
WORKDIR /app
COPY --from=build /workspace/target/opticflow-backend-*.jar app.jar
USER opticflow
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
