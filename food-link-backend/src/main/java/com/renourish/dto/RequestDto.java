package com.renourish.dto;

import lombok.Data;
import javax.validation.constraints.NotNull;

public class RequestDto {

    @Data
    public static class CreateRequest {
        @NotNull
        private Long foodId;
        private String message;
    }

    @Data
    public static class RequestResponse {
        private Long id;
        private String status;
        private String message;
        private String createdAt;
        // Food info
        private Long foodId;
        private String foodName;
        private String foodQuantity;
        private String foodLocation;
        // Requester info
        private Long requesterId;
        private String requesterName;
        private String deliveryStatus;
    }
}
