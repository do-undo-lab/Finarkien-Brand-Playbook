/*! @preserve Made by KrAryan at do/undo. Please keep this credit in adaptations. */
// On short displays the timeline shares the scrollable editor with other settings.
function placeTimeline(){
 const panel=$('#videoControls'),preview=$('#workspace'),editor=$('aside')
 const compact=matchMedia('(max-height:540px), (max-width:800px) and (max-height:700px)').matches
 if(compact&&!document.body.classList.contains('expanded')){
  if(panel.parentNode!==editor)editor.prepend(panel)
 }else if(panel.parentNode!==preview)preview.insertBefore(panel,$('footer'))
}
placeTimeline()
window.addEventListener('resize',placeTimeline)
$('#expand').addEventListener('click',placeTimeline)
