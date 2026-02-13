package com.bugtracker.service;

import com.bugtracker.model.Bug;
import com.bugtracker.model.Project;
import com.bugtracker.model.User;
import com.bugtracker.repository.BugRepository;
import com.bugtracker.repository.ProjectRepository;
import com.bugtracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BugService {

    @Autowired
    BugRepository bugRepository;

    @Autowired
    ProjectRepository projectRepository;

    @Autowired
    UserRepository userRepository;

    public List<Bug> getBugsByProject(Long projectId) {
        return bugRepository.findByProject_Id(projectId);
    }

    public List<Bug> getAllBugs() {
        return bugRepository.findAll();
    }

    public Bug getBugById(Long id) {
        return bugRepository.findById(id).orElseThrow(() -> new RuntimeException("Bug not found"));
    }

    public Bug createBug(Bug bug, Long projectId, String reporterUsername) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        User reporter = userRepository.findByUsername(reporterUsername)
                .orElseThrow(() -> new RuntimeException("Reporter not found"));

        bug.setProject(project);
        bug.setReporter(reporter);

        // Handle assignee if provided in payload (ID via JSON) - logic needed in
        // Controller or here.
        // Assuming simple pass-through if assignee object is partial. Better to look
        // up.
        if (bug.getAssignee() != null && bug.getAssignee().getId() != null) {
            User assignee = userRepository.findById(bug.getAssignee().getId()).orElse(null);
            bug.setAssignee(assignee);
        }

        return bugRepository.save(bug);
    }

    public Bug updateBug(Long id, Bug bugDetails) {
        Bug bug = getBugById(id);

        bug.setTitle(bugDetails.getTitle());
        bug.setDescription(bugDetails.getDescription());
        bug.setSeverity(bugDetails.getSeverity());
        bug.setPriority(bugDetails.getPriority());
        bug.setStatus(bugDetails.getStatus());
        bug.setUpdatedDate(LocalDateTime.now());

        if (bugDetails.getAssignee() != null && bugDetails.getAssignee().getId() != null) {
            User assignee = userRepository.findById(bugDetails.getAssignee().getId()).orElse(null);
            bug.setAssignee(assignee);
        } else if (bugDetails.getAssignee() == null) {
            bug.setAssignee(null); // Unassign
        }

        return bugRepository.save(bug);
    }

    public void deleteBug(Long id) {
        bugRepository.deleteById(id);
    }
}
