package com.renourish.controller;

import com.renourish.dto.FoodDto.*;
import com.renourish.model.User;
import com.renourish.service.FoodService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;
import java.util.Collections;

@RestController
@RequestMapping("/api/food")
public class FoodController {

    @Autowired private FoodService foodService;

    @GetMapping("/all")
    public ResponseEntity<List<FoodResponse>> getAll() {
        return ResponseEntity.ok(foodService.getAll());
    }

    /** GET /api/food/{id} — get single listing */
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(foodService.getById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /** GET /api/food/my — donor's own listings */
    @GetMapping("/my")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<List<FoodResponse>> myListings(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(foodService.getByDonor(user.getId()));
    }

    /** POST /api/food/add — add new food listing (Donor only) */
    @PostMapping("/add")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<?> addFood(
            @Valid @RequestBody FoodRequest req,
            @AuthenticationPrincipal User user) {
        try {
            FoodResponse response = foodService.addFood(req, user);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    /** DELETE /api/food/{id} — delete food listing (Donor only) */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<?> deleteFood(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        try {
            foodService.deleteFood(id, user);
            return ResponseEntity.ok(Collections.singletonMap("success", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }
}
