package com.smartq.hospital.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI smartqOpenAPI() {
        final String schemeName = "bearerAuth";
        return new OpenAPI()
            .info(new Info()
                .title("SmartQ — Hospital Queue Management System API")
                .version("1.0.0")
                .description(
                    "Spring Boot + MySQL REST APIs for Patient Registration, Appointment Booking, "
                    + "Digital Token Generation, Doctor Queue Controls, Reception Desk, and Hospital Admin Analytics."
                )
                .contact(new Contact()
                    .name("SmartQ Care Hospital Engineering")
                    .email("care@smartqhospital.in")
                )
            )
            .addSecurityItem(new SecurityRequirement().addList(schemeName))
            .components(new Components()
                .addSecuritySchemes(schemeName, new SecurityScheme()
                    .name(schemeName)
                    .type(SecurityScheme.Type.HTTP)
                    .scheme("bearer")
                    .bearerFormat("JWT")
                )
            );
    }
}
