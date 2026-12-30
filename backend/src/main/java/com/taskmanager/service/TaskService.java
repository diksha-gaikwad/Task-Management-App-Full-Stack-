package com.taskmanager.service;
import com.taskmanager.dto.*;
import com.taskmanager.entity.*;
import com.taskmanager.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class TaskService {
    private final TaskRepository tasks;
    private final UserRepository users;
    public TaskService(TaskRepository tasks, UserRepository users) { this.tasks = tasks; this.users = users; }

    public List<TaskResponse> list(String email) {
        User me = user(email);
        return tasks.findDistinctByCreatedByIdOrAssignedToIdOrderByCreatedAtDesc(me.getId(), me.getId())
            .stream().map(TaskResponse::from).toList();
    }
    public TaskResponse create(TaskRequest req, String email) {
        User me = user(email);
        Task t = new Task();
        apply(t, req);
        t.setCreatedBy(me);
        t.setAssignedTo(assignee(req.assignedToEmail(), me));
        return TaskResponse.from(tasks.save(t));
    }
    public TaskResponse update(Long id, TaskRequest req, String email) {
        User me = user(email);
        Task t = tasks.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        if (!t.getCreatedBy().getId().equals(me.getId()) &&
            (t.getAssignedTo() == null || !t.getAssignedTo().getId().equals(me.getId())))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot update this task");
        apply(t, req);
        if (t.getCreatedBy().getId().equals(me.getId()))
            t.setAssignedTo(assignee(req.assignedToEmail(), me));
        return TaskResponse.from(tasks.save(t));
    }
    public void delete(Long id, String email) {
        User me = user(email);
        Task t = tasks.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        if (!t.getCreatedBy().getId().equals(me.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the creator can delete this task");
        tasks.delete(t);
    }
    private void apply(Task t, TaskRequest r) {
        t.setTitle(r.title().trim());
        t.setDescription(r.description());
        t.setStatus(r.status() == null ? TaskStatus.TODO : r.status());
        t.setPriority(r.priority() == null ? TaskPriority.MEDIUM : r.priority());
        t.setDueDate(r.dueDate());
    }
    private User assignee(String email, User fallback) {
        if (email == null || email.isBlank()) return null;
        return users.findByEmail(email.toLowerCase())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee email not found"));
    }
    private User user(String email) {
        return users.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
