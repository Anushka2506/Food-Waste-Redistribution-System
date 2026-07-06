package com.renourish.controller;

import com.renourish.dto.RequestDto.*;
import com.renourish.model.User;
import com.renourish.service.RequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;
import java.util.Collections;

@RestController
@RequestMapping("/api/request")
public class RequestController {

    @Autowired private RequestService requestService;

    /** GET /api/request/all — role-based: donor sees incoming, NGO sees own, volunteer sees approved */
    @GetMapping("/all")
    public ResponseEntity<List<RequestResponse>> getAll(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(requestService.getRequestsForUser(user));
    }

    /** POST /api/request/create — NGO creates a food request */
    @PostMapping("/create")
    @PreAuthorize("hasRole('NGO')")
    public ResponseEntity<?> create(
            @Valid @RequestBody CreateRequest req,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(requestService.createRequest(req, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    /** PUT /api/request/{id}/accept — Volunteer accepts a request */
    @PutMapping("/{id}/accept")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<?> accept(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        try {
            return ResponseEntity.ok(requestService.acceptRequest(id, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    /** PUT /api/request/{id}/complete — Volunteer marks complete */
    @PutMapping("/{id}/complete")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<?> complete(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(requestService.completeRequest(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }
}
