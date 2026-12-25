# Stage 1: Build the Spring Boot JAR with Maven + Java 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

COPY maven-settings.xml .
COPY pom.xml .
COPY src ./src

RUN mvn -B -s maven-settings.xml -Dmaven.artifact.threads=2 package -DskipTests

# Stage 2: Run the JAR with a lightweight Java 21 JRE
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

# Render injects PORT automatically (defaulting to 8081 locally)
ENV PORT=10000
EXPOSE 10000

ENTRYPOINT ["java", "-jar", "app.jar"]
