package com.campusone.controller;

import com.campusone.model.Announcement;
import com.campusone.model.Role;
import com.campusone.model.User;
import com.campusone.repository.AnnouncementRepository;
import com.campusone.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementRepository announcementRepo;
    private final UserRepository userRepo;

    public AnnouncementController(AnnouncementRepository announcementRepo, UserRepository userRepo) {
        this.announcementRepo = announcementRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> listAnnouncements(@RequestParam(required = false) String category) {
        List<Announcement> list = (category != null && !category.isBlank() && !category.equalsIgnoreCase("ALL"))
                ? announcementRepo.findByCategoryOrderByCreatedAtDesc(category.trim().toUpperCase())
                : announcementRepo.findAllByOrderByCreatedAtDesc();

        return list.stream().map(this::toDto).toList();
    }

    public record AnnouncementRequest(String title, String content, String category, boolean important) {}

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public Map<String, Object> createAnnouncement(Authentication auth, @RequestBody AnnouncementRequest req) {
        if (req.title() == null || req.title().isBlank() || req.content() == null || req.content().isBlank()) {
            throw new IllegalArgumentException("Title and content are required");
        }
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        String cat = req.category() != null && !req.category().isBlank() ? req.category().trim().toUpperCase() : "GENERAL";

        Announcement saved = announcementRepo.save(new Announcement(
                req.title().trim(),
                req.content().trim(),
                cat,
                req.important(),
                user.getFullName(),
                user.getRole().name(),
                user.getUsername()
        ));
        return toDto(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public Map<String, Object> updateAnnouncement(Authentication auth, @PathVariable Long id, @RequestBody AnnouncementRequest req) {
        Announcement a = announcementRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Announcement not found"));
        verifyOwnership(auth, a);

        a.setTitle(req.title().trim());
        a.setContent(req.content().trim());
        a.setCategory(req.category() != null && !req.category().isBlank() ? req.category().trim().toUpperCase() : a.getCategory());
        a.setImportant(req.important());
        return toDto(announcementRepo.save(a));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public Map<String, Object> deleteAnnouncement(Authentication auth, @PathVariable Long id) {
        Announcement a = announcementRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Announcement not found"));
        verifyOwnership(auth, a);
        announcementRepo.delete(a);
        return Map.of("deleted", true);
    }

    private void verifyOwnership(Authentication auth, Announcement a) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (user.getRole() == Role.ADMIN) return;
        if (a.getAuthorUsername() != null && a.getAuthorUsername().equals(user.getUsername())) return;
        if (a.getAuthorName().equals(user.getFullName())) return;
        throw new AccessDeniedException("You can only modify your own announcements");
    }

    private Map<String, Object> toDto(Announcement a) {
        return Map.ofEntries(
                Map.entry("id", a.getId()),
                Map.entry("title", a.getTitle()),
                Map.entry("content", a.getContent()),
                Map.entry("category", a.getCategory()),
                Map.entry("important", a.isImportant()),
                Map.entry("authorName", a.getAuthorName()),
                Map.entry("authorRole", a.getAuthorRole()),
                Map.entry("authorUsername", a.getAuthorUsername() != null ? a.getAuthorUsername() : ""),
                Map.entry("createdAt", a.getCreatedAt().toString())
        );
    }
}
