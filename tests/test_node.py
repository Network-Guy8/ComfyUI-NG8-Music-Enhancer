import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch
import json

spec = importlib.util.spec_from_file_location("ng8", Path(__file__).resolve().parents[1] / "__init__.py")
ng8 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ng8)

def defaults():
    inputs = ng8.NG8MusicEnhancer.INPUT_TYPES()["required"]
    values = {k: (v[1]["default"] if len(v)>1 and "default" in v[1] else v[0][0]) for k,v in inputs.items()}

    values["model_override"] = "test-model:latest"
    return values

class Tests(unittest.TestCase):
    def test_manual(self):
        args=defaults()
        args.update(mode="Manual",tags="rock",lyrics="Hello",duration=35.0)
        with patch.object(ng8,"request_json",side_effect=AssertionError("network called")):
            self.assertEqual(ng8.NG8MusicEnhancer().compose(**args)["result"],("rock","Hello",138,35.0,"4","unknown","F minor","{}"))
    def test_auto(self):
        args=defaults()
        args.update(description="trance",lock_bpm=True)
        response={"tags":"trance","lyrics":"[Drop]\nUnwanted lyric","timesignature":"4","keyscale":"A minor"}
        with patch.object(ng8,"request_json",return_value={"message":{"content":json.dumps(response)}}) as request:
            r=ng8.NG8MusicEnhancer().compose(**args)["result"]
            self.assertEqual(r,("trance","[Drop]",138,30.0,"4","unknown","A minor","{}"))
            self.assertNotIn("duration",request.call_args.args[1]["format"]["required"])
    def test_enhance(self):
        args=defaults()
        args.update(mode="Enhance",instrumental=False,lyrics="My original lyric")
        response={"tags":"rock","bpm":99,"timesignature":"3","language":"en","keyscale":"C major"}
        with patch.object(ng8,"request_json",return_value={"message":{"content":json.dumps(response)}}):
            self.assertEqual(ng8.NG8MusicEnhancer().compose(**args)["result"][1],"My original lyric")
    def test_invalid(self):
        with self.assertRaises(ValueError): ng8.normalize("keyscale","invalid")
        with self.assertRaises(ValueError): ng8.normalize("bpm",999)

if __name__ == "__main__": unittest.main()
