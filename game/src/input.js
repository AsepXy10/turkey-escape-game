// Keyboard + mouse + touch input for Gobble Dash.
//   Space / ArrowUp / W / click / tap — jump (twice for a double jump)
//   ArrowDown / S                      — slide under branches
//   ArrowLeft / ArrowRight / A / D     — ease off / push the pace a touch
//   P                                  — pause
//   R / Enter                          — restart from an end screen
// The module only records what happened; main.js decides what it means.
export function createInput(canvas) {
  const input = {
    jumpPressed: false, // set on the frame a jump key goes down
    jumpHeld: false,
    slideHeld: false,
    slowHeld: false,
    fastHeld: false,
    pausePressed: false,
    restartPressed: false,
    anyPressed: false,
    pointerX: 0,
    pointerY: 0,
  };

  function isJump(code) {
    return code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
  }
  function isSlide(code) {
    return code === 'ArrowDown' || code === 'KeyS';
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    input.anyPressed = true;
    if (isJump(event.code)) {
      input.jumpPressed = true;
      input.jumpHeld = true;
      event.preventDefault();
    } else if (isSlide(event.code)) {
      input.slideHeld = true;
      event.preventDefault();
    } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      input.slowHeld = true;
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      input.fastHeld = true;
    } else if (event.code === 'KeyP') {
      input.pausePressed = true;
    } else if (event.code === 'KeyR' || event.code === 'Enter') {
      input.restartPressed = true;
    }
  }

  function onKeyUp(event) {
    if (isJump(event.code)) input.jumpHeld = false;
    else if (isSlide(event.code)) input.slideHeld = false;
    else if (event.code === 'ArrowLeft' || event.code === 'KeyA') input.slowHeld = false;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') input.fastHeld = false;
  }

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    input.pointerX = event.clientX - rect.left;
    input.pointerY = event.clientY - rect.top;
    input.jumpPressed = true;
    input.anyPressed = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  // Called once per frame by the game loop: edge-triggered presses are
  // consumed here so a single keypress never jumps twice.
  input.consume = function consume() {
    const pressed = {
      jump: input.jumpPressed,
      pause: input.pausePressed,
      restart: input.restartPressed,
      any: input.anyPressed,
    };
    input.jumpPressed = false;
    input.pausePressed = false;
    input.restartPressed = false;
    input.anyPressed = false;
    return pressed;
  };

  input.destroy = function destroy() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointerdown', onPointer);
  };

  return input;
}
