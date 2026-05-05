package com.refolist.task.application;

import com.refolist.task.application.dto.CreateTaskRequest;
import com.refolist.task.application.dto.ReorderTaskRequest;
import com.refolist.task.application.dto.TaskDTO;
import com.refolist.task.application.dto.UpdateTaskRequest;

import java.util.List;

/**
 * Use case interface for Task operations.
 */
public interface TaskUseCase {

    TaskDTO createTask(CreateTaskRequest request);

    TaskDTO getTaskById(String id);

    List<TaskDTO> getAllTasks();

    TaskDTO updateTask(String id, UpdateTaskRequest request);

    void reorderTasks(List<ReorderTaskRequest> requests);

    void deleteTask(String id);
}
