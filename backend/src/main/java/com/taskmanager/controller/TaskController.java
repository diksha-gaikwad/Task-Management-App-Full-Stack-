package com.taskmanager.controller;
import com.taskmanager.dto.*;
import com.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskService service;
    public TaskController(TaskService service) { this.service = service; }
    @GetMapping public List<TaskResponse> list(Authentication auth) { return service.list(auth.getName()); }
    @PostMapping public TaskResponse create(@Valid @RequestBody TaskRequest req, Authentication auth) {
        return service.create(req, auth.getName());
    }
    @PutMapping("/{id}") public TaskResponse update(@PathVariable Long id, @Valid @RequestBody TaskRequest req, Authentication auth) {
        return service.update(id, req, auth.getName());
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id, Authentication auth) {
        service.delete(id, auth.getName());
    }
}
