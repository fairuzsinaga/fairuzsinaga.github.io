<?php /* Butuh: $status, $jeda */ $ke = array_search($status, TAHAP_STATUS, true); ?>
<ol class="status" aria-label="Status proyek"><?php foreach (TAHAP_STATUS as $i => $s): ?><li<?= $i < $ke ? ' class="lewat"' : ($i === $ke ? ' class="kini' . ($jeda ? ' jeda' : '') . '" aria-current="step"' : '') ?>><span><?= $s . ($i === $ke && $jeda ? ', jeda' : '') ?></span></li><?php endforeach ?></ol>
