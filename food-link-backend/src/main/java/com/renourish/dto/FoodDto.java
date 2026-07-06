package com.renourish.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public class FoodDto {

    @Data
    public static class FoodRequest {
        @NotBlank
        private String name;

        private String description;

        @NotBlank
        private String category;


        @NotBlank
        private String quantity;

        @NotBlank
        private String locationAddress;

        private Double latitude;
        private Double longitude;

        private LocalDateTime expiryTime;
    }

    @Data
    public static class FoodResponse {
        private Long id;
        private String name;
        private String description;
        private String category;

        private String quantity;
        private String locationAddress;
        private Double latitude;
        private Double longitude;
        private String expiryTime;
        private String status;
        private Long donorId;
        private String donorName;
        private String createdAt;
        private Long requestId;
    }
}
