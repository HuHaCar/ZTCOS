# 第一阶段：在容器内用 Maven 编译打包，服务器上无需本地先生成 jar
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build

# 使用阿里云 Maven 镜像加速国内依赖下载
COPY docker-settings.xml ./docker-settings.xml
COPY pom.xml .
COPY src src
RUN mvn -q -s docker-settings.xml -DskipTests package

# 第二阶段：仅保留 JRE 和编译好的 jar，减小运行镜像体积
FROM eclipse-temurin:21-jre
ENV TZ=Asia/Shanghai
WORKDIR /app

# 使用非 root 用户运行应用
RUN useradd --system --create-home --uid 1001 appuser \
    && mkdir -p /data/ztcos/uploads \
    && chown -R appuser:appuser /app /data/ztcos

COPY --from=build /build/target/ztcos-backend-0.1.0-SNAPSHOT.jar /app/app.jar
USER appuser

# 容器内监听 8080，宿主机端口由 docker-compose.prod.yml 映射
EXPOSE 8080

ENTRYPOINT ["java", "-Xms256m", "-Xmx512m", "-XX:MaxMetaspaceSize=192m", "-jar", "/app/app.jar"]
