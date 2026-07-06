package com.renourish.controller;

import com.renourish.model.User;
import com.renourish.service.DeliveryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;

@RestController
@RequestMapping("/api/delivery")
@PreAuthorize("hasRole('VOLUNTEER')")
public class DeliveryController {

    @Autowired private DeliveryService deliveryService;

    /** GET /api/delivery/mine — volunteer's assigned deliveries */
    @GetMapping("/mine")
    public ResponseEntity<?> mine(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(deliveryService.getMyDeliveries(user));
    }

    /** POST /api/delivery/claim/{requestId} — volunteer claims a delivery */
    @PostMapping("/claim/{requestId}")
    public ResponseEntity<?> claim(
            @PathVariable Long requestId,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(deliveryService.claimDelivery(requestId, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    /** PUT /api/delivery/{id}/status — update status */
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(deliveryService.updateStatus(id, status, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    /** PUT /api/delivery/{id}/complete — mark delivery as done */
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> complete(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(deliveryService.completeDelivery(id, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }
}
