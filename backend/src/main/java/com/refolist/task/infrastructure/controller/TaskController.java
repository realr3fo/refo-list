package com.refolist.task.infrastructure.controller;

import com.refolist.task.application.TaskUseCase;
import com.refolist.task.application.dto.CreateTaskRequest;
import com.refolist.task.application.dto.ReorderTaskRequest;
import com.refolist.task.application.dto.TaskDTO;
import com.refolist.task.application.dto.UpdateTaskRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskUseCase taskUseCase;

    public TaskController(TaskUseCase taskUseCase) {
        this.taskUseCase = taskUseCase;
    }

    @PostMapping
    public ResponseEntity<TaskDTO> createTask(@RequestBody CreateTaskRequest request) {
        TaskDTO task = taskUseCase.createTask(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(task);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskDTO> getTask(@PathVariable String id) {
        TaskDTO task = taskUseCase.getTaskById(id);
        return ResponseEntity.ok(task);
    }

    @GetMapping
    public ResponseEntity<List<TaskDTO>> getAllTasks() {
        List<TaskDTO> tasks = taskUseCase.getAllTasks();
        return ResponseEntity.ok(tasks);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskDTO> updateTask(@PathVariable String id, @RequestBody UpdateTaskRequest request) {
        TaskDTO task = taskUseCase.updateTask(id, request);
        return ResponseEntity.ok(task);
    }

    @PatchMapping("/reorder")
    public ResponseEntity<Void> reorderTasks(@RequestBody List<ReorderTaskRequest> requests) {
        taskUseCase.reorderTasks(requests);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable String id) {
        taskUseCase.deleteTask(id);
        return ResponseEntity.noContent().build();
    }
}
