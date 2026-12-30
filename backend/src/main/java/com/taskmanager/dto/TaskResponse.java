package com.taskmanager.dto;
import com.taskmanager.entity.Task;
import java.time.LocalDate;
import java.time.LocalDateTime;
public record TaskResponse(Long id, String title, String description, String status,
                           String priority, LocalDate dueDate, String createdBy,
                           String assignedTo, LocalDateTime createdAt) {
    public static TaskResponse from(Task t) {
        return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(),
            t.getStatus().name(), t.getPriority().name(), t.getDueDate(),
            t.getCreatedBy().getName(),
            t.getAssignedTo() == null ? null : t.getAssignedTo().getEmail(), t.getCreatedAt());
    }
}
