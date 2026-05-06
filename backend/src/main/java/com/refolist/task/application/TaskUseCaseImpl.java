package com.refolist.task.application;

import com.refolist.task.application.dto.CreateTaskRequest;
import com.refolist.task.application.dto.ReorderTaskRequest;
import com.refolist.task.application.dto.TaskDTO;
import com.refolist.task.application.dto.UpdateTaskRequest;
import com.refolist.task.application.mapper.TaskMapper;
import com.refolist.task.domain.Task;
import com.refolist.task.domain.TaskPriority;
import com.refolist.task.domain.TaskRepository;
import com.refolist.task.domain.TaskStatus;
import com.refolist.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class TaskUseCaseImpl implements TaskUseCase {

    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;

    public TaskUseCaseImpl(TaskRepository taskRepository, TaskMapper taskMapper) {
        this.taskRepository = taskRepository;
        this.taskMapper = taskMapper;
    }

    @Override
    public TaskDTO createTask(CreateTaskRequest request) {
        TaskPriority priority = Optional.ofNullable(request.priority())
                .map(p -> TaskPriority.of(TaskPriority.PriorityLevel.valueOf(p)))
                .orElse(TaskPriority.medium());

        int position = taskRepository.findAll().size();

        Task task = new Task(UUID.randomUUID().toString(), request.title(), request.description(), priority, position);

        Optional.ofNullable(request.status())
                .map(s -> TaskStatus.of(TaskStatus.Status.valueOf(s)))
                .ifPresent(task::setStatus);
        Optional.ofNullable(request.assigneeId()).ifPresent(task::assignTo);
        Optional.ofNullable(request.dueDate()).ifPresent(task::setDueDate);

        taskRepository.save(task);
        return taskMapper.toDTO(task);
    }

    @Override
    @Transactional(readOnly = true)
    public TaskDTO getTaskById(String id) {
        return taskRepository.findById(id)
                .map(taskMapper::toDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskDTO> getAllTasks() {
        return taskRepository.findAll().stream()
                .map(taskMapper::toDTO)
                .toList();
    }

    @Override
    public TaskDTO updateTask(String id, UpdateTaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));

        Optional.ofNullable(request.title()).ifPresent(task::updateTitle);
        Optional.ofNullable(request.description()).ifPresent(task::updateDescription);
        Optional.ofNullable(request.priority())
                .map(p -> TaskPriority.of(TaskPriority.PriorityLevel.valueOf(p)))
                .ifPresent(task::updatePriority);
        Optional.ofNullable(request.status())
                .map(s -> TaskStatus.of(TaskStatus.Status.valueOf(s)))
                .ifPresent(task::setStatus);
        Optional.ofNullable(request.assigneeId()).ifPresent(task::assignTo);
        Optional.ofNullable(request.dueDate()).ifPresent(task::setDueDate);

        taskRepository.save(task);
        return taskMapper.toDTO(task);
    }

    @Override
    public void reorderTasks(List<ReorderTaskRequest> requests) {
        requests.forEach(req ->
                taskRepository.findById(req.id()).ifPresent(task -> {
                    task.setStatus(TaskStatus.of(TaskStatus.Status.valueOf(req.status())));
                    task.setPosition(req.position());
                    taskRepository.save(task);
                })
        );
    }

    @Override
    public void deleteTask(String id) {
        taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));
        taskRepository.deleteById(id);
    }
}
