package com.example.starter.web;

import java.io.IOException;
import java.time.Duration;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/** Serves the compiled SPA that the Docker build copies to classpath:/static (ADR 0004). Absent in tests and IDE runs. */
@Configuration(proxyBeanMethods = false)
class SpaConfiguration implements WebMvcConfigurer {
    private static final String STATIC = "classpath:/static/";

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/").setViewName("forward:/index.html");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Hashed file names: a missing one is a real 404, never index.html.
        registry.addResourceHandler("/assets/**")
                .addResourceLocations(STATIC + "assets/")
                .setCacheControl(
                        CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable());
        registry.addResourceHandler("/**")
                .addResourceLocations(STATIC)
                // Maven stamps every jar with the same date: a 304 would keep the previous release's index.html.
                .setUseLastModified(false)
                .setCacheControl(CacheControl.noCache())
                .resourceChain(true)
                .addResolver(new BrowserRouteResolver());
    }

    /** Unknown paths without extension are browser routes: answer index.html; SecurityConfig already denied server prefixes. */
    private static final class BrowserRouteResolver extends PathResourceResolver {
        @Override
        protected Resource getResource(String path, Resource location) throws IOException {
            Resource file = super.getResource(path, location);
            if (file != null || path.contains(".")) {
                return file;
            }
            return super.getResource("index.html", location);
        }
    }
}
