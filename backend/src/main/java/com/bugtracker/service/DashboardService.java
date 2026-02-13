package com.bugtracker.service;

import com.bugtracker.dto.DashboardMetrics;
import com.bugtracker.model.Bug;
import com.bugtracker.model.BugStatus;
import com.bugtracker.model.Priority;
import com.bugtracker.model.Severity;
import com.bugtracker.repository.BugRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    @Autowired
    BugRepository bugRepository;

    public DashboardMetrics getGlobalMetrics() {
        List<Bug> allBugs = bugRepository.findAll();
        return calculateMetrics(allBugs);
    }

    public DashboardMetrics getProjectMetrics(Long projectId) {
        List<Bug> projectBugs = bugRepository.findByProject_Id(projectId);
        return calculateMetrics(projectBugs);
    }

    private DashboardMetrics calculateMetrics(List<Bug> bugs) {
        DashboardMetrics metrics = new DashboardMetrics();
        metrics.setTotalBugs(bugs.size());

        long open = 0, closed = 0, reopened = 0, resolved = 0, inProgress = 0;
        Map<String, Long> bySeverity = new HashMap<>();
        Map<String, Long> byPriority = new HashMap<>();

        for (Bug bug : bugs) {
            // Status counts
            if (bug.getStatus() == BugStatus.NEW || bug.getStatus() == BugStatus.ASSIGNED)
                open++;
            else if (bug.getStatus() == BugStatus.CLOSED)
                closed++;
            else if (bug.getStatus() == BugStatus.REOPENED)
                reopened++;
            else if (bug.getStatus() == BugStatus.RESOLVED)
                resolved++;
            else if (bug.getStatus() == BugStatus.IN_PROGRESS)
                inProgress++;

            // Severity
            String sev = bug.getSeverity() != null ? bug.getSeverity().name() : "UNKNOWN";
            bySeverity.put(sev, bySeverity.getOrDefault(sev, 0L) + 1);

            // Priority
            String prio = bug.getPriority() != null ? bug.getPriority().name() : "UNKNOWN";
            byPriority.put(prio, byPriority.getOrDefault(prio, 0L) + 1);
        }

        metrics.setOpenBugs(open);
        metrics.setClosedBugs(closed);
        metrics.setReopenedBugs(reopened);
        metrics.setResolvedBugs(resolved);
        metrics.setInProgressBugs(inProgress);
        metrics.setBugsBySeverity(bySeverity);
        metrics.setBugsByPriority(byPriority);

        return metrics;
    }
}
