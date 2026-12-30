package com.taskmanager.dto;
import com.taskmanager.entity.TaskPriority;
import com.taskmanager.entity.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
public record TaskRequest(@NotBlank String title, String description, TaskStatus status,
                          TaskPriority priority, LocalDate dueDate, String assignedToEmail) {}
