<aside class="right-panel" aria-label="Task details">
<?php if (!$selected && !$creating): ?>
    <div class="empty-state">
        <h2>Task Details</h2>
        <p>Select a task, or hit "Add New Task", to see it here.</p>
    </div>
<?php else:
    $t = $selected ?? ['id' => 0, 'title' => '', 'description' => '', 'due' => '', 'urgency' => 'normal',
                       'visibility' => $view, 'image' => null, 'notify_at' => null, 'user_id' => $currentUserId, 'owner' => ''];
    $isOwner = (int) $t['user_id'] === $currentUserId; ?>
    <div class="editor-header">
        <h2><?= $creating ? 'Add New Task' : 'Task Details' ?></h2>
        <a class="btn-close" href="<?= h(url($view, $filter)) ?>" aria-label="Close task details">&times;</a>
    </div>

    <!-- form untuk menambah/ubah task -->
    <form class="editor-body" id="editor-form" method="post" action="actions.php" enctype="multipart/form-data">
        <input type="hidden" name="id" value="<?= (int) $t['id'] ?>">
        <?php returnFields($view, $filter); ?>

        <div class="editor-field">
            <label for="editor-name">Task Name</label>
            <input type="text" id="editor-name" name="title" value="<?= h($t['title']) ?>" placeholder="e.g. Web Programming assignment" required>
        </div>

        <div class="editor-field">
            <label for="editor-description">Description</label>
            <textarea id="editor-description" name="description" rows="3" placeholder="Add a description..."><?= h($t['description']) ?></textarea>
        </div>

        <div class="editor-row">
            <div class="editor-field">
                <label for="due-date">Due Date</label>
                <input type="date" id="due-date" name="due" value="<?= h($t['due']) ?>" required>
            </div>

            <div class="editor-field">
                <label for="urgency">Urgency</label>
                <select id="urgency" name="urgency">
                    <?php foreach (URGENCY as $k => $label): ?>
                        <option value="<?= $k ?>" <?= $t['urgency'] === $k ? 'selected' : '' ?>><?= $label ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
        </div>

        <?php if ($isOwner): ?>
            <div class="editor-field">
                <label for="visibility">Visibility</label>
                <select id="visibility" name="visibility">
                    <option value="personal" <?= $t['visibility'] === 'personal' ? 'selected' : '' ?>>Personal (only me)</option>
                    <option value="shared" <?= $t['visibility'] === 'shared' ? 'selected' : '' ?>>Shared (everyone)</option>
                </select>
            </div>
        <?php else: ?>
            <p class="hint">Created by <?= h($t['owner']) ?> &middot; Shared</p>
        <?php endif; ?>

        <div class="editor-field">
            <label for="notify-at">Notification Time (optional)</label>
            <input type="datetime-local" id="notify-at" name="notify_at" aria-describedby="notif-status"
                   value="<?= $t['notify_at'] ? h(date('Y-m-d\TH:i', strtotime($t['notify_at']))) : '' ?>">
            <!-- permission is only requested when this button is pressed -->
            <button type="button" class="btn-tool" id="btn-enable-notif" hidden>Enable system notifications</button>
            <p class="hint" id="notif-status" role="status" aria-live="polite"></p>
        </div>

        <div class="editor-field" role="group" aria-labelledby="image-label">
            <span class="field-label" id="image-label">Image (optional)</span>

            <img id="image-preview" src="<?= $t['image'] ? h(UPLOAD_URL . $t['image']) : '' ?>"
                 alt="<?= $t['image'] ? 'Photo attached to this task' : '' ?>" <?= $t['image'] ? '' : 'hidden' ?>>
            <video id="camera-video" autoplay playsinline muted hidden aria-label="Camera preview"></video>

            <div class="btn-row">
                <button type="button" class="btn-tool" id="btn-camera">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                        <circle cx="12" cy="13" r="4"/>
                    </svg>
                    <span>Camera</span>
                </button>

                <button type="button" class="btn-tool" id="btn-capture" hidden>
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <circle cx="12" cy="12" r="10"/>
                        <circle cx="12" cy="12" r="4"/>
                    </svg>
                    <span>Capture</span>
                </button>

                <button type="button" class="btn-tool" id="btn-upload">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <path d="M17 8l-5-5-5 5"/>
                        <path d="M12 3v12"/>
                    </svg>
                    <span>Upload</span>
                </button>

                <button type="button" class="btn-tool" id="btn-remove-image" <?= $t['image'] ? '' : 'hidden' ?>>
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M3 6h18"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                        <path d="M10 11v6M14 11v6"/>
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                    <span>Remove</span>
                </button>
            </div>

            <!-- JS melakukan resize dan data handling -->
            <input type="file" id="image-file" name="image" accept="image/*" hidden>
            <input type="hidden" name="image_data" id="image-data" value="">
            <input type="hidden" name="remove_image" id="remove-image" value="">

            <p class="hint">JPG, PNG, WEBP or GIF. Max 2 MB.</p>
            <p class="hint" id="image-status" role="status" aria-live="polite"></p>
        </div>

        <div class="editor-actions">
            <button type="submit" name="action" value="delete" class="btn-save"><?= $creating ? 'Add Task' : 'Save Changes' ?></button>
            <?php if ($selected && $isOwner): ?>
                <button type="submit" name="action" value="save" class="btn-delete" formnovalidate
                        onclick="return confirm('Delete this task?')">Delete Task</button>
            <?php endif; ?>
        </div>
    </form>
<?php endif; ?>
</aside>
