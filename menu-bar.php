<nav class="sidebar" aria-label="Main menu">
    <div>
        <p class="sidebar-title">Menu</p>
        <ul class="menu">
            <li><a href="<?= h(url('personal')) ?>" <?= $view === 'personal' ? 'aria-current="page"' : '' ?>>Personal</a></li>
            <li><a href="<?= h(url('shared')) ?>" <?= $view === 'shared' ? 'aria-current="page"' : '' ?>>Shared</a></li>
        </ul>
    </div>

    <form method="post" action="actions.php" class="user-switch">
        <input type="hidden" name="action" value="switch_user">
        <?php returnFields($view, $filter, $selected['id'] ?? null); ?>
        <label for="user-select">Signed in as</label>
        <select id="user-select" name="user_id">
            <?php foreach ($users as $u): ?>
                <option value="<?= (int) $u['id'] ?>" <?= (int) $u['id'] === $currentUserId ? 'selected' : '' ?>><?= h($u['name']) ?></option>
            <?php endforeach; ?>
        </select>
        <!-- explicit button: changing a select with the arrow keys must not reload the page -->
        <button type="submit" class="btn-tool">Switch user</button>
    </form>
</nav>
