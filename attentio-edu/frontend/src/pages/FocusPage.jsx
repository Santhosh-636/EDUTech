import React, { useEffect, useRef, useState } from 'react'
import { FaceMesh } from '@mediapipe/face_mesh'
import { Camera } from '@mediapipe/camera_utils'

const API_BASE = 'http://localhost:8000'

export default function FocusPage() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [attention, setAttention] = useState(0)
  const [studentId, setStudentId] = useState('student123')
  const [courseId, setCourseId] = useState('courseABC')
  const [pomodoroSessionId, setPomodoroSessionId] = useState(null)

  useEffect(() => {
    const videoElement = videoRef.current
    const canvasElement = canvasRef.current
    if (!videoElement || !canvasElement) return

    const faceMesh = new FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    })

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    })

    faceMesh.onResults((results) => {
      const canvasCtx = canvasElement.getContext('2d')
      canvasCtx.save()
      canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height)
      canvasCtx.drawImage(
        results.image,
        0,
        0,
        canvasElement.width,
        canvasElement.height,
      )
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        const landmarks = results.multiFaceLandmarks[0]

        // base score: how centered the nose is
        const noseTip = landmarks[1]
        const dx = Math.abs(noseTip.x - 0.5)
        const dy = Math.abs(noseTip.y - 0.5)
        let score = 1 - Math.min(1, Math.sqrt(dx * dx + dy * dy) * 2)

        // eye aspect ratio approximation: when eyes close, vertical distance shrinks
        const leftUpper = landmarks[159]
        const leftLower = landmarks[145]
        const rightUpper = landmarks[386]
        const rightLower = landmarks[374]
        const leftEyeOpen = Math.abs(leftUpper.y - leftLower.y)
        const rightEyeOpen = Math.abs(rightUpper.y - rightLower.y)
        const eyeOpen = (leftEyeOpen + rightEyeOpen) / 2

        // heuristics: typical open eye ~0.03–0.05 in normalized coords; closed < 0.01
        let eyeFactor = 1
        if (eyeOpen < 0.01) {
          eyeFactor = 0
        } else if (eyeOpen < 0.03) {
          eyeFactor = (eyeOpen - 0.01) / (0.03 - 0.01) // 0 -> 1 between 0.01 and 0.03
        }

        score = score * eyeFactor
        score = Math.max(0, Math.min(1, score))
        setAttention(score)
      } else {
        setAttention(0)
      }
      canvasCtx.restore()
    })

    const camera = new Camera(videoElement, {
      onFrame: async () => {
        await faceMesh.send({ image: videoElement })
      },
      width: 640,
      height: 480,
    })

    camera.start()

    return () => {
      camera.stop()
    }
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      const payload = {
        student_id: studentId,
        course_id: courseId,
        metrics: [
          {
            timestamp: new Date().toISOString(),
            attention_score: attention,
          },
        ],
      }
      fetch(`${API_BASE}/attention/metrics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {})
    }, 5000)

    return () => clearInterval(interval)
  }, [attention, studentId, courseId])

  const startPomodoro = async () => {
    const resp = await fetch(`${API_BASE}/attention/pomodoro/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: studentId,
        course_id: courseId,
        duration_minutes: 25,
      }),
    })
    const data = await resp.json()
    setPomodoroSessionId(data.session_id)
  }

  const endPomodoro = async () => {
    if (!pomodoroSessionId) return
    const resp = await fetch(`${API_BASE}/attention/pomodoro/end`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: pomodoroSessionId,
        average_attention: attention,
      }),
    })
    const data = await resp.json()
    alert(`Suggestion: ${data.suggestion}`)
    setPomodoroSessionId(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Focus Mode</h2>
          <p className="text-xs text-slate-500">
            Track live attention and run focused pomodoro sessions.
          </p>
        </div>
        <div className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
          Attention: {(attention * 100).toFixed(1)}%
        </div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-slate-600">Student ID</span>
            <input
              className="h-8 rounded-md border border-slate-300 px-2 text-sm focus:border-slate-500 focus:outline-none"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="text-slate-600">Course ID</span>
            <input
              className="h-8 rounded-md border border-slate-300 px-2 text-sm focus:border-slate-500 focus:outline-none"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            />
          </label>
        </div>
        <div className="mt-2 flex flex-col gap-3 md:flex-row">
          <video ref={videoRef} className="hidden" />
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            style={{ aspectRatio: '4 / 3' }}
            className="w-full max-w-xl rounded-lg border border-slate-200 bg-black/80"
          />
        </div>
        <div className="flex gap-2 text-sm">
          <button
            onClick={startPomodoro}
            disabled={!!pomodoroSessionId}
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            Start
          </button>
          <button
            onClick={endPomodoro}
            disabled={!pomodoroSessionId}
            className="rounded-md bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-300 disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            End
          </button>
        </div>
      </div>
    </div>
  )
}
