package com.refolist.task.application.mapper;

import com.refolist.task.application.dto.TaskDTO;
import com.refolist.task.domain.Task;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {

    public TaskDTO toDTO(Task task) {
        return new TaskDTO(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus().getStatus().name(),
                task.getPriority().getLevel().name(),
                task.getAssigneeId().orElse(null),
                task.getDueDate().orElse(null),
                task.getPosition(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
