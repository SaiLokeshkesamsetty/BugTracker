package com.bugtracker.controller;

import com.bugtracker.model.Bug;
import com.bugtracker.service.BugService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/bugs")
public class BugController {

    @Autowired
    BugService bugService;

    @GetMapping
    @PreAuthorize("hasRole('USER') or hasRole('DEVELOPER') or hasRole('TESTER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public List<Bug> getAllBugs() {
        return bugService.getAllBugs();
    }

    @GetMapping("/project/{projectId}")
    @PreAuthorize("hasRole('USER') or hasRole('DEVELOPER') or hasRole('TESTER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public List<Bug> getBugsByProject(@PathVariable Long projectId) {
        return bugService.getBugsByProject(projectId);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('DEVELOPER') or hasRole('TESTER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Bug> getBugById(@PathVariable Long id) {
        return ResponseEntity.ok(bugService.getBugById(id));
    }

    @PostMapping("/project/{projectId}")
    @PreAuthorize("hasRole('USER') or hasRole('DEVELOPER') or hasRole('TESTER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Bug> createBug(@PathVariable Long projectId,
            @RequestBody Bug bug,
            @AuthenticationPrincipal UserDetails customUser) {
        return ResponseEntity.ok(bugService.createBug(bug, projectId, customUser.getUsername()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('DEVELOPER') or hasRole('TESTER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Bug> updateBug(@PathVariable Long id, @RequestBody Bug bug) {
        return ResponseEntity.ok(bugService.updateBug(id, bug));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<?> deleteBug(@PathVariable Long id) {
        bugService.deleteBug(id);
        return ResponseEntity.ok().build();
    }
}
