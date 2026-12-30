package com.taskmanager.controller;
import com.taskmanager.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserRepository users;
    public UserController(UserRepository users) { this.users = users; }
    @GetMapping public List<Map<String,Object>> list(Authentication auth) {
        return users.findAll().stream().filter(u -> !u.getEmail().equals(auth.getName()))
            .map(u -> Map.<String,Object>of("id",u.getId(),"name",u.getName(),"email",u.getEmail())).toList();
    }
}
